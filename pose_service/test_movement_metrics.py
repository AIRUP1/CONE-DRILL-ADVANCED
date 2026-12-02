"""Synthetic-trajectory tests for movement_metrics (no models or video needed).
Run:  python -m pytest pose_service/test_movement_metrics.py -q
"""
import numpy as np
import pytest

import movement_metrics as mm

FPS = 120.0


def frames(seconds):
    return np.arange(0, seconds, 1 / FPS)


def test_vertical_jump_flight_time_height():
    # 0.60 s flight => h = g t^2 / 8 = 0.441 m = 17.4 in
    t = frames(2.0)
    y = np.full_like(t, 900.0)               # on the ground (large y)
    air = (t >= 0.70) & (t < 1.30)
    phase = (t[air] - 0.70) / 0.60
    y[air] = 900 - 4 * 120 * phase * (1 - phase)  # parabola, 120 px apex
    r = mm.vertical_jump_metrics(t, y, mm.Calibration(), FPS)
    assert r["flightTimeS"] == pytest.approx(0.58, abs=0.05)
    assert r["jumpHeightIn"] == pytest.approx(16.0, abs=2.5)
    lo, hi = r["jumpHeightRangeIn"]
    assert lo <= r["jumpHeightIn"] <= hi
    # works with no calibration, and says so is not required for this metric
    assert not any("No distance calibration" in m for m in r["limits"])


def test_vertical_jump_no_air_phase():
    t = frames(1.0)
    r = mm.vertical_jump_metrics(t, np.full_like(t, 900.0), mm.Calibration(), FPS)
    assert "jumpHeightIn" not in r
    assert any("airborne" in m for m in r["limits"])


def test_sprint_splits_and_speed_calibrated():
    t = frames(5.0)
    # constant 8 m/s, 100 px per metre
    x = 100 + 8.0 * 100 * t
    steps = 4.5  # Hz
    diff = 30 * np.sin(2 * np.pi * steps / 2 * t)  # alternating feet => 'steps' crossings/s
    cal = mm.Calibration(px_per_m=100.0)
    r = mm.sprint_metrics(t, x, diff, cal, FPS, split_yards=(10, 20, 40))
    assert r["peakSpeedMs"] == pytest.approx(8.0, abs=0.3)
    assert r["splitsS"]["10yd"] == pytest.approx(10 * 0.9144 / 8.0, abs=0.03)
    assert r["splitsS"]["40yd"] == pytest.approx(40 * 0.9144 / 8.0, abs=0.03)
    assert r["stepFrequencyHz"] == pytest.approx(steps, abs=0.6)


def test_sprint_uncalibrated_reports_no_speed():
    t = frames(3.0)
    r = mm.sprint_metrics(t, 100 + 800 * t, np.zeros_like(t), mm.Calibration(), FPS)
    assert "peakSpeedMs" not in r and "splitsS" not in r
    assert any("calibration" in m for m in r["limits"])


def test_broadcast_pan_suppresses_units():
    t = frames(3.0)
    cal = mm.Calibration(px_per_m=100.0, camera_is_static=False)
    r = mm.sprint_metrics(t, 100 + 800 * t, np.zeros_like(t), cal, FPS)
    assert "peakSpeedMs" not in r
    assert any("pans" in m for m in r["limits"])


def test_cod_detects_90_degree_cut():
    t = frames(3.0)
    n = len(t)
    x = np.zeros(n); y = np.zeros(n)
    half = n // 2
    # run along +x, brief slow plant, then along +y
    x[:half] = 600 * t[:half]
    x[half:] = x[half - 1]
    y[half:] = 600 * (t[half:] - t[half])
    r = mm.cod_metrics(t, x, y, mm.Calibration(px_per_m=100), FPS)
    assert r["cutCount"] == 1
    assert r["cuts"][0]["headingChangeDeg"] >= 60
    assert r["cuts"][0]["tPlantS"] == pytest.approx(1.5, abs=0.25)


def test_cod_straight_line_has_no_cut():
    t = frames(2.0)
    r = mm.cod_metrics(t, 500 * t, np.zeros_like(t), mm.Calibration(), FPS)
    assert r["cutCount"] == 0


def test_broad_jump_distance_calibrated():
    t = frames(2.0)
    y = np.full_like(t, 900.0)
    x = np.full_like(t, 200.0)
    air = (t >= 0.8) & (t < 1.2)
    ph = (t[air] - 0.8) / 0.4
    y[air] = 900 - 4 * 80 * ph * (1 - ph)
    # 2.4 m = 240 px at 100 px/m, travelled during flight, then stationary
    x[air] = 200 + 240 * ph
    x[t >= 1.2] = 440
    r = mm.broad_jump_metrics(t, x, y, mm.Calibration(px_per_m=100.0), FPS)
    assert r["distanceIn"] == pytest.approx(2.4 * 39.37, abs=6)
    assert "distanceFtIn" in r


def test_fill_gaps_and_smooth():
    v = np.array([1, np.nan, 3, 4, np.nan, np.nan, 7.0])
    f = mm.fill_gaps(v)
    assert not np.isnan(f).any() and f[1] == pytest.approx(2.0)
    assert len(mm.smooth(f, 5)) == len(f)


def test_dispatcher_rejects_unknown():
    with pytest.raises(ValueError):
        mm.compute("nope", mm.Track(), mm.Calibration(), FPS)
