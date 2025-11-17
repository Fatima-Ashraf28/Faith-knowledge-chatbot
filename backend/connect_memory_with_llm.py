import os
from langchain_groq import ChatGroq
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain import hub
from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# Load vectorstore
DB_FAISS_PATH = "vectorstore/db_faiss_csv"
embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
db = FAISS.load_local(DB_FAISS_PATH, embedding_model, allow_dangerous_deserialization=True)

# LLM setup
GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0.5,
    max_tokens=512,
    api_key=GROQ_API_KEY,
)

# Retrieval QA chain
retrieval_prompt = hub.pull("langchain-ai/retrieval-qa-chat")
combine_docs_chain = create_stuff_documents_chain(llm, retrieval_prompt)
rag_chain = create_retrieval_chain(db.as_retriever(search_kwargs={'k': 3}), combine_docs_chain)

# Query loop
user_query = input("Ask about Quran: ")

response = rag_chain.invoke({'input': user_query})

# Answer + references
print("ANSWER:\n", response["answer"])
print("\nREFERENCES:")
for doc in response["context"]:
    print(f"- {doc.metadata['source']}")
