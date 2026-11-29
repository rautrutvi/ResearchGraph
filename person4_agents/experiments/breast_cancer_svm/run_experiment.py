"""Breast cancer SVM experiment (reproduces Entezari, arXiv:1807.01334)."""
import argparse
import json
import sys
import time

from sklearn.datasets import load_breast_cancer
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

KERNELS = ["linear", "poly", "rbf", "sigmoid"]


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--kernel", default="rbf")
    parser.add_argument("--C", type=float, default=1.0)
    parser.add_argument("--test-size", type=float, default=0.2)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--no-scale", action="store_true")
    return parser.parse_args()


def check_settings(args):
    if args.kernel not in KERNELS:
        sys.exit(f"ERROR: invalid kernel '{args.kernel}'. Choose one of {KERNELS}")
    if args.C <= 0:
        sys.exit(f"ERROR: invalid C {args.C}. C must be greater than 0")
    if not 0 < args.test_size < 1:
        sys.exit(f"ERROR: invalid test_size {args.test_size}. Use a value between 0 and 1")


def main():
    args = parse_args()
    check_settings(args)
    start = time.time()

    data = load_breast_cancer()
    X_train, X_test, y_train, y_test = train_test_split(
        data.data, data.target, test_size=args.test_size, random_state=args.seed
    )
    print(f"Loaded {len(data.data)} samples; train={len(X_train)}, test={len(X_test)}")

    svm = SVC(kernel=args.kernel, C=args.C)
    model = svm if args.no_scale else make_pipeline(StandardScaler(), svm)
    print("Training...")
    model.fit(X_train, y_train)

    predictions = model.predict(X_test)
    metrics = {
        "accuracy": round(float(accuracy_score(y_test, predictions)), 4),
        "test_errors": int((predictions != y_test).sum()),
        "n_train": len(X_train),
        "n_test": len(X_test),
        "seconds": round(time.time() - start, 2),
        "settings": {
            "kernel": args.kernel,
            "C": args.C,
            "test_size": args.test_size,
            "seed": args.seed,
            "scaled": not args.no_scale,
        },
    }
    print("METRICS: " + json.dumps(metrics))


if __name__ == "__main__":
    main()