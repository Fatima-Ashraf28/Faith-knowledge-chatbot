import os
from dotenv import load_dotenv
load_dotenv()

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain import hub
from langchain_groq import ChatGroq
from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain

DB_FAISS_PATH="vectorstore/db_faiss_csv"
EMBED_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

_vectorstore=None
_llm=None
_rag_chain=None



#Load vectorstore following code
def load_vectorstore():
    global _vectorstore
    if _vectorstore is None:
        embedding_model=HuggingFaceEmbeddings(model_name=EMBED_MODEL)
        _vectorstore=FAISS.load_local(DB_FAISS_PATH, embedding_model, allow_dangerous_deserialization=True)
    return _vectorstore
    
    
    
    #load groq 
def load_llm():
    global _llm
    if _llm is None:
        GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
        _llm = ChatGroq(
            model=os.environ.get("GROQ_MODEL_NAME", "llama-3.1-8b-instant"),
            temperature=float(os.environ.get("GROQ_TEMPERATURE", 0.5)),
            max_tokens=int(os.environ.get("GROQ_MAX_TOKENS", 512)),
            api_key=GROQ_API_KEY,
        )
    return _llm




#now create a RAG chain as k=3 it get top 3 response
def get_rag_chain(k=3):
    global _rag_chain
    if _rag_chain is None:
        db=load_vectorstore()
        llm=load_llm()
        retrieval_prompt=hub.pull("langchain-ai/retrieval-qa-chat")
        combine_docs_chain=create_stuff_documents_chain(llm, retrieval_prompt)
        _rag_chain = create_retrieval_chain(db.as_retriever(search_kwargs={'k': k}), combine_docs_chain)

    return _rag_chain

#Now following code give cahtbot response
def get_bot_response(query, k=3):
    """
    Returns a tuple: (answer_text, [reference_strings])
    reference_strings are taken from doc.metadata['source'] if present.
    """
    chain=get_rag_chain(k=k)
    response=chain.invoke({"input": query})
    answer=response.get("answer", "")
    context_docs=response.get("context", [])
    references=[]
    for d in context_docs:
        #metadata give like albaqrah 1:2 
        src = d.metadata.get("source") if hasattr(d, "metadata") else None

        
        if not src:
            try:
                src=d.metadata
            except:
                src=None
        if src:
            references.append(str(src))
    return answer, references


#this file code give answer and reference answer that they give from data