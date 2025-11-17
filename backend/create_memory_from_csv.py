import pandas as pd
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain.schema import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
import os

# Path to CSV
CSV_PATH = "data/Quran_English.csv"
DB_FAISS_PATH = "vectorstore/db_faiss_csv"

# Load CSV
df = pd.read_csv(CSV_PATH)

# Convert CSV rows to documents
documents = []
for _, row in df.iterrows():
    verse_text = row['Verse']
    metadata = {
        "source": f"{row['Name']} {row['Surah']}:{row['Ayat']}"
    }
    documents.append(Document(page_content=verse_text, metadata=metadata))

# Optional: Split long verses (not always necessary, depends on chunk size)
text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
chunks = text_splitter.split_documents(documents)

# Create embeddings
embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
db = FAISS.from_documents(chunks, embedding_model)

# Save FAISS vector store
os.makedirs("vectorstore", exist_ok=True)
db.save_local(DB_FAISS_PATH)

print(f"Vectorstore created at {DB_FAISS_PATH}, total docs: {len(chunks)}")
