from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score

data = load_breast_cancer()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.2, random_state=42
)

models = [
    ("SVM (raw)", SVC(kernel="rbf")),
    ("SVM (scaled)", make_pipeline(StandardScaler(), SVC(kernel="rbf"))),
    ("K-NN k=10 (raw)", KNeighborsClassifier(n_neighbors=10)),
    ("K-NN k=10 (scaled)", make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=10))),
]
for name, model in models:
    model.fit(X_train, y_train)
    print(name, "accuracy:", round(accuracy_score(y_test, model.predict(X_test)), 4))