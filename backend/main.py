from fastapi import FastAPI,Depends
from models import Product
import database_models
from database import SessionLocal,engine
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from fastapi.middleware.cors import CORSMiddleware



database_models.Base.metadata.create_all(bind=engine)
app=FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
def get_db():
    try:
        db=SessionLocal()
        yield db
    finally:
        db.close()

@app.get("/get_all_products")
def get_all_products(db:Session=Depends(get_db)):
    db_products=db.query(database_models.Product).all()
    return db_products

@app.get("/get_particular_product/{id}")
def get_particular_product(id :int,db:Session=Depends(get_db)):
    db_product=db.query(database_models.Product).filter(database_models.Product.id==id).first()
    if db_product:
        return db_product
    return f"Not found the product{id}"

@app.post("/add_product")
def add_product(add: Product, db=Depends(get_db)):
    try:
        db_product = database_models.Product(**add.model_dump())

        db.add(db_product)
        db.commit()
        db.refresh(db_product)

        return db_product

    except Exception as e:
        db.rollback()
        print(type(e))
        print(e)
        raise

@app.put("/update_product")
def up_product(id:int,up_product:Product,db:Session=Depends(get_db)):
    db_product=db.query(database_models.Product).filter(database_models.Product.id==id).first()
    if db_product:
        db_product.name=up_product.name
        db_product.price=up_product.price
        db_product.category=up_product.category
        db_product.brand=up_product.brand
        db_product.description=up_product.description
        db.commit()
        return f"success {id}"
    else:
        return f"Not found the product {id}"

@app.delete("/delete/{id}")
def get_del(id: int,db:Session=Depends(get_db)):
   db_del=db.query(database_models.Product).filter(database_models.Product.id==id).first()
   if db_del:
      db.delete(db_del)
      db.commit()
      return "delete succes"
   else:
      return" id not found"
                
