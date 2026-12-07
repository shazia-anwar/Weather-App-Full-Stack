from app.database import get_db_connection

try:
    connection = get_db_connection()
    
    print("MySQL database connected successfully!")
    
    cursor = connection.cursor()
    cursor.execute("SHOW TABLES;")
    
    tables = cursor.fetchall()
    print("Available tables:", tables)
    
    cursor.close()
    connection.close()

except Exception as error:
    print("Database connection failed:", error)
