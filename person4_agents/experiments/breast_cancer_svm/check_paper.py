import time
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score

data = load_breast_cancer()
print("Samples:", data.data.shape[0], "Features:", data.data.shape[1])
print("Malignant:", (data.target == 0).sum(), "Benign:", (data.target == 1).sum())

X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.2, random_state=42
)
print("Train:", len(X_train), "Test:", len(X_test))

start = time.time()
models = [("SVM (RBF)", SVC(kernel="rbf")),
          ("K-NN (k=10)", KNeighborsClassifier(n_neighbors=10))]
for name, model in models:
    model.fit(X_train, y_train)
    acc = accuracy_score(y_test, model.predict(X_test))
    print(name, "accuracy:", round(acc, 4))
print("Total seconds:", round(time.time() - start, 2))