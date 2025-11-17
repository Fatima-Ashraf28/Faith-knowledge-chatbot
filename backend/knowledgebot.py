import os
import streamlit as st
from datetime import datetime
import pandas as pd
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain import hub
from langchain_groq import ChatGroq
from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain
from langchain.schema import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from dotenv import load_dotenv

load_dotenv()

# ----- Paths -----
CSV_PATH = "data/Quran_English.csv"
DB_FAISS_PATH = "vectorstore/db_faiss_csv"

# ----- Vectorstore & Embeddings -----
@st.cache_resource
def get_vectorstore():
    if os.path.exists(DB_FAISS_PATH):
        embedding_model = HuggingFaceEmbeddings(model_name='sentence-transformers/all-MiniLM-L6-v2')
        db = FAISS.load_local(DB_FAISS_PATH, embedding_model, allow_dangerous_deserialization=True)
        return db
    else:
        # Create FAISS vectorstore from CSV if not exists
        df = pd.read_csv(CSV_PATH)
        documents = []
        for _, row in df.iterrows():
            metadata = {"source": f"{row['Name']} {row['Surah']}:{row['Ayat']}"}
            documents.append(Document(page_content=row['Verse'], metadata=metadata))

        # Optional splitting
        splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
        chunks = splitter.split_documents(documents)

        embedding_model = HuggingFaceEmbeddings(model_name='sentence-transformers/all-MiniLM-L6-v2')
        db = FAISS.from_documents(chunks, embedding_model)
        os.makedirs("vectorstore", exist_ok=True)
        db.save_local(DB_FAISS_PATH)
        return db

# ----- Helper -----
def get_today_str():
    return datetime.now().strftime("%Y-%m-%d")

# ----- Streamlit App -----
def main():
    st.set_page_config(page_title="IslamicBot – Quran & Hadith", page_icon="🕌", layout="wide")

    st.markdown("""
    <style>
    .stApp { background-color: #f4f7f9; }
    .chat-bubble { border-radius: 12px; padding: 10px 14px; margin-bottom: 10px; max-width: 80%; line-height: 1.5; }
    .user-bubble { background-color: #DCF8C6; align-self: flex-end; }
    .assistant-bubble { background-color: #E8EAF6; align-self: flex-start; }
    .sidebar .sidebar-content { background-color: #E3F2FD; }
    </style>
    """, unsafe_allow_html=True)

    st.title("🕌 IslamicBot – Quran & Hadith Helper")

    # Sidebar chat history
    st.sidebar.header("💬 Chat History")
    if 'history' not in st.session_state:
        st.session_state.history = {}
    if 'active_chat' not in st.session_state:
        st.session_state.active_chat = None

    today = get_today_str()
    for date, chats in sorted(st.session_state.history.items(), reverse=True):
        st.sidebar.markdown(f"### 🗓️ {date}")
        for idx, chat in enumerate(chats):
            if st.sidebar.button(chat['title'], key=f"{date}_{idx}"):
                st.session_state.active_chat = (date, idx)

    st.sidebar.markdown("---")
    if st.sidebar.button("➕ New Chat"):
        st.session_state.active_chat = None
    if st.sidebar.button("🗑️ Clear All History"):
        st.session_state.history = {}
        st.session_state.active_chat = None
        st.rerun()

    # Active chat messages
    if st.session_state.active_chat:
        date, idx = st.session_state.active_chat
        chat_data = st.session_state.history[date][idx]
        st.session_state.messages = chat_data['messages']
        st.subheader(f"💭 {chat_data['title']}")
    else:
        st.session_state.messages = []
        st.subheader("💬 New Conversation")

    for message in st.session_state.messages:
        role_class = 'user-bubble' if message['role'] == 'user' else 'assistant-bubble'
        st.markdown(f"<div class='chat-bubble {role_class}'>{message['content']}</div>", unsafe_allow_html=True)

    # Input
    prompt = st.chat_input("Ask me anything about Islam...")
    if prompt:
        st.session_state.messages.append({'role': 'user', 'content': prompt})
        st.markdown(f"<div class='chat-bubble user-bubble'>{prompt}</div>", unsafe_allow_html=True)

        try:
            vectorstore = get_vectorstore()
            llm = ChatGroq(
                model="llama-3.1-8b-instant",
                temperature=0.5,
                max_tokens=512,
                api_key=os.environ.get("GROQ_API_KEY"),
            )

            retrieval_prompt = hub.pull("langchain-ai/retrieval-qa-chat")
            combine_docs_chain = create_stuff_documents_chain(llm, retrieval_prompt)
            rag_chain = create_retrieval_chain(vectorstore.as_retriever(search_kwargs={'k': 3}), combine_docs_chain)

            response = rag_chain.invoke({'input': prompt})
            result = response["answer"]

            # Show answer + references
            references = [doc.metadata['source'] for doc in response["context"]]
            result_with_refs = f"{result}\n\nReferences:\n" + "\n".join(references)

            st.markdown(f"<div class='chat-bubble assistant-bubble'>{result_with_refs}</div>", unsafe_allow_html=True)
            st.session_state.messages.append({'role': 'assistant', 'content': result_with_refs})

            # Save to history
            if not st.session_state.active_chat:
                title = prompt[:35] + "..." if len(prompt) > 35 else prompt
                if today not in st.session_state.history:
                    st.session_state.history[today] = []
                st.session_state.history[today].append({
                    'title': title,
                    'messages': st.session_state.messages.copy()
                })
                st.session_state.active_chat = (today, len(st.session_state.history[today]) - 1)
            else:
                date, idx = st.session_state.active_chat
                st.session_state.history[date][idx]['messages'] = st.session_state.messages.copy()

        except Exception as e:
            st.error(f"Error: {str(e)}")

if __name__ == "__main__":
    main()
