import torch
import torch.nn as nn
import numpy as np
from sklearn.preprocessing import MinMaxScaler

# Traffic data (example)
data = np.array([
10,12,15,14,18,20,21,23,25,27,26,24,22,20,19,21,23,25,28,30
], dtype=np.float32).reshape(-1,1)

# Normalize data
scaler = MinMaxScaler()
data_scaled = scaler.fit_transform(data)

window = 5

X = []
y = []

for i in range(len(data_scaled) - window):
    X.append(data_scaled[i:i+window])
    y.append(data_scaled[i+window])

X = torch.tensor(np.array(X)).float()
y = torch.tensor(np.array(y)).float()


class TrafficLSTM(nn.Module):

    def __init__(self):
        super().__init__()

        self.lstm = nn.LSTM(input_size=1, hidden_size=64, num_layers=2, batch_first=True)
        self.fc = nn.Linear(64,1)

    def forward(self,x):

        out,_ = self.lstm(x)

        out = out[:,-1,:]

        out = self.fc(out)

        return out


model = TrafficLSTM()

criterion = nn.MSELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)

epochs = 500

for epoch in range(epochs):

    output = model(X)

    loss = criterion(output,y)

    optimizer.zero_grad()

    loss.backward()

    optimizer.step()

    if epoch % 50 == 0:
        print(f"Epoch {epoch} Loss {loss.item():.4f}")

torch.save(model.state_dict(),"traffic_lstm_model.pth")
torch.save(scaler,"scaler.pth")

print("Model trained and saved.")