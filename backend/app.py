import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from rag_service import get_bot_response

load_dotenv()

app = Flask(__name__)
# ✅ Allow all origins (React frontend needs this)
CORS(app, resources={r"/*": {"origins": "*"}})

@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Faith Knowledge Chatbot Backend Running ✅"})

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})

@app.route("/ask", methods=["POST"])
def ask():
    data = request.get_json() or {}
    query = data.get("query")

    if not query:
        return jsonify({"error": "Missing 'query' in request body"}), 400

    k = int(data.get("k", 3))

    try:
        answer, references = get_bot_response(query, k=k)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

    return jsonify({
        "query": query,
        "answer": answer,
        "references": references
    })

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
