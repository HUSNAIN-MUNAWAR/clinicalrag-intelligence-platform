from app.safety.classifier import MedicalSafetyClassifier
from app.evaluation.metrics import precision_at_k, recall_at_k, mrr, ndcg_at_k
from app.rag.citation_builder import CitationBuilder
from app.rag.llm import LLMProvider


def test_safety_refuses_dosage():
    d = MedicalSafetyClassifier().check("What dosage of amoxicillin should I take?")
    assert not d.allowed
    assert d.category in {"prescription", "drug_interaction"}


def test_metrics():
    items = [{"document_id": "a"}, {"document_id": "b"}]
    assert recall_at_k(items, ["a"], 2) == 1
    assert precision_at_k(items, ["a"], 2) == 0.5
    assert mrr(items, ["b"]) == 0.5
    assert ndcg_at_k(items, ["a"], 2) > 0


def test_citation_builder():
    citations, chunks, docs = CitationBuilder().build(
        [
            {
                "chunk_id": "c1",
                "document_id": "d1",
                "title": "T",
                "source_name": "S",
                "section": "abstract",
                "text": "This is evidence text used for a citation.",
                "score": 0.9,
            }
        ]
    )
    assert citations[0].citation_id == "C1"
    assert chunks[0].chunk_id == "c1"
    assert docs[0]["document_id"] == "d1"


def test_grounded_answer_uses_builder_citation_ids_and_reports_partial_coverage():
    retrieved = [
        {
            "chunk_id": "c1",
            "document_id": "d1",
            "title": "First",
            "text": "The first evidence sentence is long enough to be selected for the grounded answer.",
        },
        {
            "chunk_id": "c2",
            "document_id": "d1",
            "title": "Second",
            "text": "The second evidence sentence is also long enough to be selected for the grounded answer.",
        },
        {
            "chunk_id": "c1",
            "document_id": "d1",
            "title": "First duplicate",
            "text": "The duplicate must not receive a new citation identifier.",
        },
    ]
    builder = CitationBuilder()
    citations, _, _ = builder.build(retrieved)
    answer = LLMProvider().generate_grounded_answer("question", retrieved, citations)

    assert "[C1]" in answer
    assert "[C2]" in answer
    assert "[C3]" not in answer
    assert builder.citation_coverage(answer, citations) == 1.0
