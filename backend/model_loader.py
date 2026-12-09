from pathlib import Path
import joblib

MODEL_PATH = Path(__file__).resolve().parent.parent / "fraudshield_model.pkl"

_model = None


def load_model():
    global _model
    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model not found: {MODEL_PATH}")
        _model = joblib.load(MODEL_PATH)
    return _model
