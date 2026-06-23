from fastapi import APIRouter, Depends, HTTPException, Response
from typing import Annotated
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.repositories import shelf as shelf_repo
from app.schemas.shelf import ShelfCreate, ShelfUpdate, ShelfResponse

router = APIRouter(tags=["Shelves"])


@router.get("", response_model=list[ShelfResponse])
async def list_shelves(
    session: Annotated[AsyncSession, Depends(get_db)],
) -> list[ShelfResponse]:
    shelves = await shelf_repo.get_all(session)
    return shelves


@router.post("", response_model=ShelfResponse, status_code=201)
async def create_shelf(
    data: ShelfCreate,
    session: Annotated[AsyncSession, Depends(get_db)],
) -> ShelfResponse:
    shelf = await shelf_repo.create(session, data)
    return shelf


@router.put("/{shelf_id}", response_model=ShelfResponse)
async def update_shelf(
    shelf_id: int,
    data: ShelfUpdate,
    session: Annotated[AsyncSession, Depends(get_db)],
) -> ShelfResponse:
    shelf = await shelf_repo.update(session, shelf_id, data)
    if shelf is None:
        raise HTTPException(status_code=404, detail="Shelf not found")
    return shelf


@router.delete("/{shelf_id}", status_code=204, response_class=Response)
async def delete_shelf(
    shelf_id: int,
    session: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    deleted = await shelf_repo.delete(session, shelf_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Shelf not found")
    return Response(status_code=204)
