from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
#connetion to the database
db_url="mysql+pymysql://root:password@localhost:3306/ecommerce_db"

#to build the engine to connect to the database
engine=create_engine(db_url)

# to create the session to connect to the database
SessionLocal=sessionmaker(autocommit=False,autoflush=False,bind=engine)