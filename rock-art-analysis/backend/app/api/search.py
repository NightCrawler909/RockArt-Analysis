"""Similarity search endpoints."""

from fastapi import APIRouter, HTTPException, Query

from services.search_service import SearchService

router = APIRouter(prefix="/search", tags=["search"])
service = SearchService()


@router.post("/refresh")
async def refresh_index():
    """Force a rebuild of the FAISS index from the latest embeddings."""
    service._ready = False  # force rebuild
    service.ensure_index()
    return {"status": "ok"}


@router.get("/{shape_id}")
async def similar_shapes(shape_id: str, k: int = Query(5, ge=1, le=50)):
    """Return the k most similar shapes for a given shape id."""
    try:
        results = service.similar_by_shape(shape_id, k)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return {"shape_id": shape_id, "matches": results}
