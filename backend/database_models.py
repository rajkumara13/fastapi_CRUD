from sqlalchemy import Column,Integer,String,Float,Text
from sqlalchemy.ext.declarative import declarative_base

Base=declarative_base()
# this use to create the table in the database and also to create the object of the table in the database.
# this like python to sql query convertion
class Product(Base):
     __tablename__="products"
     id= Column(Integer,primary_key=True,index=True)
     name= Column(String(100))
     price= Column(Float)
     category= Column(String(100))
     brand= Column(String(100))
     description= Column(Text)