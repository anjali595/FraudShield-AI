from flask import Flask, jsonify
from flask_cors import CORS

from database import init_db
from routes.api import api

app = Flask(__name__)
CORS(app)
app.register_blueprint(api)
init_db()


@app.errorhandler(404)
def not_found(_error):
    return jsonify({"error": "Endpoint not found"}), 404


@app.errorhandler(405)
def method_not_allowed(_error):
    return jsonify({"error": "Method not allowed"}), 405


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
