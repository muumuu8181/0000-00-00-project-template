from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import Item as DBItem
from ..schemas import Item, ItemCreate, ItemUpdate, ScanRequest

router = APIRouter()


@router.get("/items", response_model=List[Item])
def read_items(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    items = db.query(DBItem).offset(skip).limit(limit).all()
    return items


@router.post("/items", response_model=Item)
def create_item(item: ItemCreate, db: Session = Depends(get_db)):
    db_item = DBItem(**item.model_dump())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.get("/items/{item_id}", response_model=Item)
def read_item(item_id: int, db: Session = Depends(get_db)):
    db_item = db.query(DBItem).filter(DBItem.id == item_id).first()
    if db_item is None:
        raise HTTPException(status_code=404, detail="Item not found")
    return db_item


@router.put("/items/{item_id}", response_model=Item)
def update_item(item_id: int, item: ItemUpdate, db: Session = Depends(get_db)):
    db_item = db.query(DBItem).filter(DBItem.id == item_id).first()
    if db_item is None:
        raise HTTPException(status_code=404, detail="Item not found")

    for key, value in item.model_dump(exclude_unset=True).items():
        setattr(db_item, key, value)

    db.commit()
    db.refresh(db_item)
    return db_item


@router.delete("/items/{item_id}")
def delete_item(item_id: int, db: Session = Depends(get_db)):
    db_item = db.query(DBItem).filter(DBItem.id == item_id).first()
    if db_item is None:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(db_item)
    db.commit()
    return {"message": "Item deleted"}


@router.post("/scan")
def scan_item(request: ScanRequest, db: Session = Depends(get_db)):
    item = db.query(DBItem).filter(DBItem.nfc_tag_id == request.nfc_tag_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not associated with this tag")

    if request.action == "increment":
        item.quantity += 1
    elif request.action == "decrement":
        if item.quantity > 0:
            item.quantity -= 1
        else:
            raise HTTPException(status_code=400, detail="Cannot decrement below 0")

    db.commit()
    db.refresh(item)
    return {"message": f"Updated {item.name}", "new_quantity": item.quantity}
