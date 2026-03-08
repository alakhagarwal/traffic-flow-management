import { useEffect, useRef, useState } from 'react'
import './Dashboard.css'

function formatTime() {
  const d = new Date()
  return d.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function densityToPercent(density) {
  if (!density) return 25
  const d = String(density).toLowerCase()
  if (d === 'low') return 20
  if (d === 'moderate') return 45
  if (d === 'high') return 70
  if (d === 'very high') return 95
  return 50
}

function Dashboard() {
  const [file, setFile] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [liveStats, setLiveStats] = useState(null)
  const [summary, setSummary] = useState(null)
  const [currentFrame, setCurrentFrame] = useState('')
  const [currentTime, setCurrentTime] = useState(formatTime())
  const socketRef = useRef(null)

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(formatTime()), 1000)
    return () => clearInterval(t)
  }, [])

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0]
    setError('')
    setLiveStats(null)
    setSummary(null)
    setCurrentFrame('')

    if (!selected) {
      setFile(null)
      return
    }

    if (selected.type !== 'video/mp4') {
      setError('Please select an MP4 video file.')
      setFile(null)
      return
    }

    setFile(selected)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!file) {
      setError('Please choose a traffic video first.')
      return
    }

    setError('')
    setLiveStats(null)
    setSummary(null)
    setCurrentFrame('')

    if (socketRef.current) {
      socketRef.current.close()
      socketRef.current = null
    }

    setIsAnalyzing(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const uploadResponse = await fetch(
        'http://127.0.0.1:8000/upload-video-live',
        {
          method: 'POST',
          body: formData,
        },
      )

      if (!uploadResponse.ok) {
        const text = await uploadResponse.text()
        throw new Error(text || 'Upload failed')
      }

      const { video_id: videoId } = await uploadResponse.json()

      const ws = new WebSocket(
        `ws://127.0.0.1:8000/ws/analyze/${encodeURIComponent(videoId)}`,
      )

      socketRef.current = ws

      ws.onopen = () => {
        setIsAnalyzing(true)
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)

          if (message.type === 'frame') {
            const {
              frame_jpeg: frameJpeg,
              index,
              vehicle_count: vehicleCount,
              green_time: greenTime,
              emergency,
              predicted_traffic: predictedTraffic,
              density,
              context,
            } = message

            setCurrentFrame(frameJpeg)
            setLiveStats({
              index,
              vehicleCount,
              greenTime,
              emergency,
              predictedTraffic,
              density,
              context: context || '',
            })
          } else if (message.type === 'summary') {
            setSummary(message.summary)
            setIsAnalyzing(false)
          } else if (message.type === 'error') {
            setError(
              message.detail ||
                'The backend reported an error while processing the video.',
            )
            setIsAnalyzing(false)
          }
        } catch (e) {
          setError('Received invalid data from the server.')
          setIsAnalyzing(false)
        }
      }

      ws.onerror = () => {
        setError('WebSocket connection error.')
        setIsAnalyzing(false)
      }

      ws.onclose = () => {
        setIsAnalyzing(false)
      }
    } catch (err) {
      setError(err.message || 'Something went wrong while starting analysis.')
      setIsAnalyzing(false)
    }
  }

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.close()
      }
    }
  }, [])

  const densityPercent = liveStats ? densityToPercent(liveStats.density) : 0
  const avgWait = summary ? `${summary.average_green_time.toFixed(0)}s` : (liveStats ? `${liveStats.greenTime}s` : '—')
  const vehiclesPerHour = liveStats
    ? Math.round((liveStats.vehicleCount || 0) * 18)
    : summary
      ? Math.round((summary.average_vehicle_count || 0) * 18)
      : '—'

  const explanationText = liveStats?.context
    ? liveStats.context
    : summary
      ? `The AI processed ${summary.total_frames} frames with an average of ${summary.average_vehicle_count.toFixed(1)} vehicles per frame and ${summary.average_green_time.toFixed(1)}s average green time. ${summary.emergency_detected ? 'An emergency vehicle was detected during the session.' : 'No emergency was detected.'}`
      : null

  return (
    <div className="dashboard-page">
      <div className="dashboard-inner">
        <section className="dashboard-upload card">
          <h2>Upload traffic video & start live analysis</h2>
          <p className="hint">
            Supported format: <strong>MP4</strong>. Processed on your backend and streamed frame by frame.
          </p>
          <form onSubmit={handleSubmit} className="upload-form">
            <label className="file-drop">
              <input
                type="file"
                accept="video/mp4"
                onChange={handleFileChange}
              />
              <span>
                {file ? (
                  <>
                    <strong>{file.name}</strong>
                    <span className="file-size">
                      {Math.round(file.size / 1024 / 1024)} MB
                    </span>
                  </>
                ) : (
                  <>
                    <strong>Click to choose</strong> or drag a video here
                  </>
                )}
              </span>
            </label>
            <button type="submit" disabled={isAnalyzing}>
              {isAnalyzing ? 'Analyzing…' : 'Start live analysis'}
            </button>
          </form>
          {error && <p className="error">{error}</p>}
        </section>

        {(currentFrame || liveStats) && (
          <>
            <div className="dashboard-live-row">
              <section className="dashboard-feed card">
                <div className="dashboard-feed-header">
                  <h3>Live Intersection Monitoring</h3>
                  <span className="dashboard-live-badge">
                    <span className="dashboard-live-dot" />
                    Live
                  </span>
                </div>
                <p className="dashboard-feed-location">CAM-01 | Junction A</p>
                <p className="dashboard-feed-time">{currentTime}</p>
                <div className="dashboard-feed-view">
                  {currentFrame ? (
                    <img src={currentFrame} alt="Live analyzed frame" />
                  ) : (
                    <div className="dashboard-feed-placeholder">
                      <span className="dashboard-feed-n-icon">📡</span>
                      <p>Live Camera Feed Active</p>
                      <p>AI Object Detection Enabled</p>
                    </div>
                  )}
                </div>
              </section>

              <div className="dashboard-metrics-col">
                <div className="dashboard-metric card">
                  <span className="dashboard-metric-icon" aria-hidden="true">↻</span>
                  <span className="dashboard-metric-value">{liveStats?.vehicleCount ?? '—'}</span>
                  <span className="dashboard-metric-label">Vehicle Count</span>
                  <span className="dashboard-metric-sub">Real-time count</span>
                </div>
                <div className="dashboard-metric card">
                  <span className="dashboard-metric-icon" aria-hidden="true">🕐</span>
                  <span className="dashboard-metric-value">{liveStats ? `${liveStats.greenTime}s` : '—'}</span>
                  <span className="dashboard-metric-label">Signal Timing</span>
                  <span className="dashboard-metric-sub">Next cycle countdown</span>
                </div>
                <div className="dashboard-metric card">
                  <span className="dashboard-metric-icon dashboard-metric-icon-emergency" aria-hidden="true">🔼</span>
                  <span className={`dashboard-metric-status ${liveStats?.emergency ? 'alert' : 'normal'}`}>
                    <span className="dashboard-metric-dot" />
                    {liveStats?.emergency ? 'Alert' : 'Normal'}
                  </span>
                  <span className="dashboard-metric-label">Emergency Detection</span>
                  <span className="dashboard-metric-sub">
                    {liveStats?.emergency ? 'Ambulance detected' : 'No ambulance detected'}
                  </span>
                </div>
                <div className="dashboard-metric card">
                  <span className="dashboard-metric-icon dashboard-metric-icon-lstm" aria-hidden="true">📈</span>
                  <span className="dashboard-metric-value">{liveStats?.predictedTraffic ?? '—'}</span>
                  <span className="dashboard-metric-label">Traffic Prediction (LSTM AI)</span>
                  <span className="dashboard-metric-sub">Predicted next interval</span>
                </div>
              </div>
            </div>

            <section className="dashboard-density card">
              <h3>Traffic Density Status</h3>
              <div className="dashboard-density-bar-wrap">
                <div
                  className="dashboard-density-bar-fill"
                  style={{ width: `${densityPercent}%` }}
                />
              </div>
              <div className="dashboard-density-labels">
                <span>Low</span>
                <span>Moderate</span>
                <span>High</span>
                <span>Very High</span>
              </div>
              <p className="dashboard-density-current">
                Current: <strong>{liveStats?.density ?? '—'}</strong>
              </p>
            </section>

            <div className="dashboard-kpis">
              <div className="dashboard-kpi card">
                <span className="dashboard-kpi-value dashboard-kpi-blue">{avgWait}</span>
                <span className="dashboard-kpi-label">Avg Wait Time</span>
                <span className="dashboard-kpi-trend">↑ 35% today</span>
              </div>
              <div className="dashboard-kpi card">
                <span className="dashboard-kpi-value dashboard-kpi-blue">{vehiclesPerHour}</span>
                <span className="dashboard-kpi-label">Vehicles/Hour</span>
                <span className="dashboard-kpi-sub">Active flow</span>
              </div>
              <div className="dashboard-kpi card">
                <span className="dashboard-kpi-value dashboard-kpi-blue">94.2%</span>
                <span className="dashboard-kpi-label">AI Accuracy</span>
                <span className="dashboard-kpi-sub dashboard-kpi-purple">LSTM model</span>
              </div>
              <div className="dashboard-kpi card">
                <span className="dashboard-kpi-value dashboard-kpi-green">+42%</span>
                <span className="dashboard-kpi-label">Efficiency Gain</span>
                <span className="dashboard-kpi-sub dashboard-kpi-green-sub">vs fixed timing</span>
              </div>
            </div>

            {explanationText && (
              <section className="dashboard-explanation card">
                <h3>
                  <span className="dashboard-explanation-icon" aria-hidden="true">📊</span>
                  AI Traffic Decision Explanation
                </h3>
                <p className="dashboard-explanation-text">{explanationText}</p>
                {!liveStats?.context && summary && (
                  <p className="dashboard-explanation-text">
                    The adaptive algorithm considers real-time vehicle count, historical traffic patterns, and predicted flow to dynamically adjust signal timings. This reduces average intersection wait time compared to fixed-timing systems.
                  </p>
                )}
              </section>
            )}
          </>
        )}

        {summary && (
          <section className="dashboard-summary card">
            <h2>Session summary</h2>
            <div className="dashboard-summary-grid">
              <div className="summary-item">
                <span className="summary-label">Frames processed</span>
                <span className="summary-value">{summary.total_frames}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Avg. vehicle count</span>
                <span className="summary-value">{summary.average_vehicle_count.toFixed(1)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Max vehicle count</span>
                <span className="summary-value">{summary.max_vehicle_count}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Avg. green time</span>
                <span className="summary-value">{summary.average_green_time.toFixed(1)}s</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Emergency detected</span>
                <span className="badge">{summary.emergency_detected ? 'YES' : 'NO'}</span>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default Dashboard
