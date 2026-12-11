import numpy as np
import pytest
import football_analytics as fa

FPS = 30.0


def test_landmarks_nfl_hash_and_counts():
    lm = fa.field_landmarks("nfl")
    assert len(lm) == 21 * 4
    hashes = {round(y, 2) for n, x, y in lm if n.startswith("50yd_hash")}
    assert hashes == {round(70.75 / 3, 2), round(fa.FIELD_WID_YD - 70.75 / 3, 2)}
    col = {round(y, 2) for n, x, y in fa.field_landmarks("college") if n.startswith("50yd_hash")}
    assert 20.0 in col


def test_hash_spacing_is_18ft6():
    lm = {n: y for n, x, y in fa.field_landmarks("nfl") if n.startswith("50yd_hash")}
    assert (lm["50yd_hash_R"] - lm["50yd_hash_L"]) * 3 == pytest.approx(18.5, abs=0.01)


def test_tracking_rows_speed():
    t = np.arange(0, 3, 1 / FPS)
    xy = np.column_stack([60 + 8.0 * t, np.full_like(t, 20.0)])  # 8 yd/s
    r = fa.tracking_rows(xy, FPS)
    assert np.median(r["s"]) == pytest.approx(8.0, abs=0.2)
    assert np.median(r["dir"]) == pytest.approx(0.0, abs=1.0)


def _speeds(n=300, snap=120, whistle=240, players=22):
    sp = np.full((n, players), 0.3)
    sp[snap:whistle] = 5.0
    return sp


def test_snap_and_whistle():
    sp = _speeds()
    snap = fa.detect_snap(sp, FPS)
    assert snap == 120
    assert fa.detect_whistle(sp, snap, FPS) == pytest.approx(240, abs=2)


def test_snap_none_when_no_quiet_period():
    sp = np.full((200, 22), 3.0)
    assert fa.detect_snap(sp, FPS) is None


def test_pre_snap_motion_flags_one_player():
    sp = _speeds()
    sp[80:119, 3] = 2.5
    assert fa.pre_snap_motion(sp, 120, FPS) == [3]


def test_split_times_forty():
    t = np.arange(0, 6, 1 / FPS)
    x = 10 + 9.0 * t  # 9 yd/s
    sp = fa.split_times(x, FPS, 0, (10, 20, 40))
    assert sp["10yd"] == pytest.approx(10 / 9, abs=0.05)
    assert sp["40yd"] == pytest.approx(40 / 9, abs=0.05)
    assert fa.split_times(x, FPS, 0, (100,))["100yd"] is None


def test_separation_nearest_defender():
    tgt = np.array([[0.0, 0.0], [1.0, 0.0]])
    dfn = np.array([[[3.0, 0.0], [0.0, 2.0]], [[3.0, 0.0], [1.0, 1.0]]])
    assert fa.separation(tgt, dfn).tolist() == pytest.approx([2.0, 1.0])


def test_route_break_detected():
    n = 60
    x = np.concatenate([np.linspace(50, 62, 30), np.full(30, 62.0)])
    y = np.concatenate([np.full(30, 20.0), np.linspace(20, 32, 30)])
    r = fa.route_summary(np.column_stack([x, y]), los_x=50, fps=10)
    assert r["breakAngleDeg"] >= 80 and r["breakFrame"] is not None
    assert r["maxDepthYd"] == pytest.approx(12, abs=0.1)


def test_player_metrics_mph():
    t = np.arange(0, 4, 1 / FPS)
    xy = np.column_stack([50 + 9.0 * t, np.full_like(t, 20.0)])
    rows = fa.tracking_rows(xy, FPS)
    m = fa.player_play_metrics(rows, FPS, 0, len(t) - 1)
    assert m["maxSpeedMph"] == pytest.approx(9 * 2.0455, abs=0.8)


def test_alignment_shotgun():
    o = np.zeros((11, 2)); o[:, 0] = 50.0; o[:, 1] = np.linspace(10, 43, 11)
    o[5, 0] = 46.0  # QB 4 yd back (direction +1, LOS x=50)
    a = fa.alignment_summary(o, qb_idx=5, los_x=50.0)
    assert a["shotgunLike"] and a["qbDepthYd"] == pytest.approx(4.0)
