import os
import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import transforms, datasets
from torch.utils.data import DataLoader
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("train_classifier")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
OUTPUT_CLASSIFIER_PATH = os.path.join(MODELS_DIR, "fire_classifier.pt")
CLASSIFIER_DATASET_DIR = r"P:\Main Project\Finalyr_project\ML_Models\Flame\Training\Training"


class FireBinaryCNN(nn.Module):
    def __init__(self):
        super(FireBinaryCNN, self).__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 16, kernel_size=3, padding=1),
            nn.BatchNorm2d(16),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
            nn.Conv2d(16, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(),
            nn.MaxPool2d(2, 2)
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(64 * 16 * 16, 128),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(128, 2)
        )

    def forward(self, x):
        x = self.features(x)
        x = self.classifier(x)
        return x


def train_binary_classifier(epochs: int = 5, batch_size: int = 16):
    os.makedirs(MODELS_DIR, exist_ok=True)
    
    transform = transforms.Compose([
        transforms.Resize((128, 128)),
        transforms.RandomHorizontalFlip(),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    train_dir = CLASSIFIER_DATASET_DIR
    if not os.path.exists(train_dir):

        logger.warning(f"Classification dataset directory not found at {train_dir}")
        return None

    logger.info(f"Loading image classification dataset from: {train_dir}")
    full_dataset = datasets.ImageFolder(train_dir, transform=transform)
    subset_indices = list(range(min(600, len(full_dataset))))
    dataset = torch.utils.data.Subset(full_dataset, subset_indices)
    dataloader = DataLoader(dataset, batch_size=batch_size, shuffle=True)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    logger.info(f"Training binary classifier on device: {device}")

    model = FireBinaryCNN().to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)

    for epoch in range(epochs):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0

        for images, labels in dataloader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item() * images.size(0)
            _, predicted = torch.max(outputs, 1)
            total += labels.size(0)
            correct += (predicted == labels).sum().item()

        epoch_loss = running_loss / total if total > 0 else 0
        epoch_acc = (correct / total) * 100 if total > 0 else 0
        logger.info(f"Epoch [{epoch+1}/{epochs}] - Loss: {epoch_loss:.4f} | Accuracy: {epoch_acc:.2f}%")

    torch.save(model.state_dict(), OUTPUT_CLASSIFIER_PATH)
    logger.info(f"Saved binary classifier model state to: {OUTPUT_CLASSIFIER_PATH}")
    return model


if __name__ == "__main__":
    train_binary_classifier(epochs=3)
