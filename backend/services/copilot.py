def copilot_answer(message):
    text = (message or "").lower()

    if any(word in text for word in ("precision", "recall", "f1")):
        answer = ("Validation precision is 84.00%, recall is 62.69%, and F1 score is 71.79%. "
                  "Precision means that among transactions predicted as fraud, 84% were fraud in validation; "
                  "recall means the model found 62.69% of actual frauds. These are validation results, not live production guarantees.")
    elif any(word in text for word in ("false positive", "false negative")):
        answer = ("A false positive is a genuine transaction incorrectly flagged as fraud. A false negative is a fraud "
                  "transaction missed by the model. Validation showed 8 false positives and 25 false negatives.")
    elif "prevention" in text or "practice" in text:
        answer = ("Use layered controls: step-up authentication, velocity limits, merchant and device risk checks, "
                  "behavioral monitoring, customer alerts, and rapid investigation. FraudShield is a decision-support tool; it should not block transactions automatically without review and safeguards.")
    elif "workflow" in text or "detection" in text:
        answer = ("The workflow validates 15 transaction features, applies the saved preprocessing pipeline, estimates fraud "
                  "probability with XGBoost, compares it with the saved threshold 0.23353128, and stores the prediction. Human review remains important.")
    elif "limitation" in text or "accuracy" in text:
        answer = ("Validation accuracy was 99.29%, but class imbalance can make accuracy misleading. The model's validation "
                  "precision was 84.00%, recall 62.69%, and F1 71.79%. Live performance depends on data quality and drift.")
    elif "merchant" in text or "transaction" in text:
        answer = ("A transaction is explained by its category, merchant, job, amount, time, location, and customer history. "
                  "The model combines these features to output a probability, but it does not provide a complete causal explanation.")
    else:
        answer = ("FraudShield AI is a rule-based fraud analysis assistant. It explains credit card fraud concepts, the detection "
                  "workflow, model metrics, and prevention practices. I do not use live LLM data or fabricate prediction results.")

    return {
        "answer": answer,
        "mode": "rule-based",
        "limitations": "This assistant provides predefined educational guidance, not legal, financial, or real-time investigative advice.",
    }
