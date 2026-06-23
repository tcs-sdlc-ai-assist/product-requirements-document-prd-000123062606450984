from fastapi import APIRouter, Depends, HTTPException, Response
from typing import Annotated
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.repositories import tag as tag_repo
from app.schemas.tag import TagCreate, TagResponse

router = APIRouter(tags=["Tags"])


@router.get("", response_model=list[TagResponse])
async def list_tags(
    session: Annotated[AsyncSession, Depends(get_db)],
) -> list[TagResponse]:
    return await tag_repo.get_all(session)


@router.post("", response_model=TagResponse, status_code=201)
async def create_tag(
    data: TagCreate,
    session: Annotated[AsyncSession, Depends(get_db)],
) -> TagResponse:
    return await tag_repo.create(session, data)


@router.delete("/{tag_id}", status_code=204, response_class=Response)
async def delete_tag(
    tag_id: int,
    session: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    deleted = await tag_repo.delete(session, tag_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Tag not found")
    return Response(status_code=204)
