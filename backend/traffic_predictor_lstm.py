import torch
import torch.nn as nn
import numpy as np

class TrafficLSTM(nn.Module):

    def __init__(self):
        super().__init__()

        self.lstm = nn.LSTM(1,64,2,batch_first=True)
        self.fc = nn.Linear(64,1)

    def forward(self,x):

        out,_ = self.lstm(x)

        out = out[:,-1,:]

        return self.fc(out)


model = TrafficLSTM()
model.load_state_dict(torch.load("traffic_lstm_model.pth"))
model.eval()

scaler = torch.load("scaler.pth", weights_only=False)

history = []
window = 5


def predict_traffic(vehicle_count):

    history.append(vehicle_count)

    if len(history) < window:
        return vehicle_count

    seq = np.array(history[-window:]).reshape(-1,1)

    seq_scaled = scaler.transform(seq)

    seq_scaled = torch.tensor(seq_scaled).float().unsqueeze(0)

    pred = model(seq_scaled).detach().numpy()

    pred = scaler.inverse_transform(pred)

    return int(pred[0][0])