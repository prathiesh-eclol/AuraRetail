import sqlite3
from typing import List, Optional
from pydantic import BaseModel

# Pydantic Schemas
class ProductBase(BaseModel):
    name: str
    description: str
    category: str
    tags: str
    price: float
    stock: int

class Product(ProductBase):
    id: int

class DwellTimeLogBase(BaseModel):
    aisle_id: str
    timestamp: str 
    duration: float
    count: int

class DwellTimeLog(DwellTimeLogBase):
    id: int

# Database Initialization
DB_NAME = "auraretail.db"

def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    # Create Product Table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        category TEXT,
        tags TEXT,
        price REAL,
        stock INTEGER
    )
    ''')

    # Create DwellTimeLog Table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS dwell_time_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        aisle_id TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        duration REAL,
        count INTEGER
    )
    ''')
    
    conn.commit()
    conn.close()

def seed_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute('SELECT COUNT(*) FROM products')
    if cursor.fetchone()[0] == 0:
        products = [
            ("Breathable Cotton Shirt", "Lightweight shirt perfect for humid weather", "Apparel", "breathable,summer,cotton", 1299.0, 50),
            ("Thermal Jacket", "Heavy winter jacket", "Apparel", "winter,warm", 3999.0, 20),
            ("Smart Air Purifier", "HEPA air purifier for home", "Electronics", "home,health,smart", 8500.0, 15),
            ("Organic Mangoes", "Fresh organic alphonso mangoes", "Fresh Produce", "food,fruit,summer", 800.0, 100),
            ("Traditional Diya Set", "Clay diyas for Diwali", "Home Goods", "festival,diwali,decor", 250.0, 200),
            ("Linen Trousers", "Comfortable linen wear", "Apparel", "breathable,summer,linen", 1499.0, 30),
        ]
        cursor.executemany('INSERT INTO products (name, description, category, tags, price, stock) VALUES (?, ?, ?, ?, ?, ?)', products)
        conn.commit()
    conn.close()

init_db()
seed_db()
