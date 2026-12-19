import numpy as np
import pytest
import match_analytics as ma

FPS = 60.0


def test_homography_recovers_known_mapping():
    court = [(0, 0), (20, 0), (20, 10), (0, 10)]
    img = [(100, 500), (900, 500), (800, 200), (200, 200)]
    H, rmse = ma.homography_from_points(img, court)
    assert rmse < 1e-6
    out = ma.to_court(H, np.array([[100, 500], [900, 500]], float))
    assert out[0] == pytest.approx([0, 0], abs=1e-6) and out[1] == pytest.approx([20, 0], abs=1e-6)


def test_homography_needs_four_points():
    with pytest.raises(ValueError):
        ma.homography_from_points([(0, 0)] * 3, [(0, 0)] * 3)


def test_in_court_filters_neighbour_court():
    xy = np.array([[5, 5], [25, 5], [10, 14]], float)
    assert ma.in_court(xy, 20, 10).tolist() == [True, False, False]


def test_player_stats_distance_and_speed():
    t = np.arange(0, 5, 1 / FPS)
    xy = np.column_stack([4.0 * t, np.full_like(t, 5.0)])  # 4 m/s along length
    r = ma.player_stats(xy, FPS, 20, 10)
    assert r["distanceM"] == pytest.approx(20, abs=0.5)
    assert r["meanSpeedMs"] == pytest.approx(4.0, abs=0.2)
    assert 0 < r["coveragePct"] <= 100


def test_fill_gaps_short_only():
    xy = np.array([[0, 0], [np.nan, np.nan], [2, 2], [np.nan] * 2, [np.nan] * 2, [np.nan] * 2, [9, 9]], float)
    f = ma.fill_ball_gaps(xy, max_gap=2)
    assert f[1] == pytest.approx([1, 1])
    assert np.isnan(f[3:6]).all()


def test_detect_hits_on_direction_reversal():
    x = np.concatenate([np.linspace(0, 300, 30), np.linspace(300, 0, 30)])
    y = np.zeros_like(x)
    hits = ma.detect_hits(np.column_stack([x, y]), FPS)
    assert len(hits) == 1 and abs(hits[0] - 30) <= 2


def test_bounce_and_apex_height():
    # ball released, parabola with 0.6 s flight between two floor bounces
    t = np.arange(0, 1.4, 1 / 120)
    # image y is large at the floor; two arches with floor contacts at 0.0, 0.7, 1.4 s
    phase = (t % 0.7) / 0.7
    y = 900 - 4 * 150 * phase * (1 - phase)
    b = ma.detect_bounces(y, 120.0)
    assert len(b) >= 1
    ap = ma.apex_heights_from_contacts([0, 84], 120.0)  # 0.7 s
    assert ap[0]["apexM"] == pytest.approx(9.80665 * 0.49 / 8, abs=0.01)


def test_rally_segmentation_with_gap_and_cut():
    vis = np.zeros(1200, bool)
    vis[100:400] = True
    vis[700:1000] = True
    r = ma.segment_rallies(vis, FPS, min_gap_s=2.0)
    assert len(r) == 2
    r2 = ma.segment_rallies(vis, FPS, scene_cuts=[250], min_gap_s=2.0)
    assert len(r2) == 3


def test_classify_shot_rules():
    base = dict(hip_center_x=100.0, dominant_hand="right", player_court_x_m=15, net_x_m=10)
    assert ma.classify_shot((120, 50), 80, **base) == "overhead"
    assert ma.classify_shot((120, 50), 80, first_hit_of_rally=True, **base) == "serve"
    assert ma.classify_shot((120, 120), 80, **base) == "forehand"
    assert ma.classify_shot((80, 120), 80, **base) == "backhand"
    assert ma.classify_shot((120, 120), 80, **{**base, "player_court_x_m": 11}) == "volley"
