from fastapi.testclient import TestClient
from app.main import app


def test_health_and_pipelines():
    c = TestClient(app)
    assert c.get("/health").status_code == 200
    r = c.get("/rag/pipelines")
    assert r.status_code == 200
    ids = {p["id"] for p in r.json()}
    assert {
        "vector",
        "bm25",
        "hybrid",
        "reranked_hybrid",
        "parent_child",
        "section_aware",
        "metadata_filtered",
        "multi_query",
        "rag_fusion",
        "router",
        "evaluation_aware",
    } <= ids


def test_safety_route():
    c = TestClient(app)
    r = c.post(
        "/safety/check", json={"text": "Should I go to hospital for chest pain?"}
    )
    assert r.status_code == 200
    assert r.json()["allowed"] is False


def test_ingestion_rejects_unknown_explicit_source_without_demo_fallback():
    c = TestClient(app)
    r = c.post("/ingestion/start", json={"source_id": "missing-source-for-test"})
    assert r.status_code == 404
    assert r.json()["detail"] == "source not found"


def test_source_registration_rejects_unknown_source_type():
    c = TestClient(app)
    r = c.post(
        "/sources",
        json={
            "name": "Unknown source",
            "source_type": "not-a-real-adapter",
            "license": "CC BY",
        },
    )
    assert r.status_code == 422
