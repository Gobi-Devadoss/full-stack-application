import sqlite3

conn = sqlite3.connect('C:/Users/gobid/OneDrive/Desktop/Fullstack_Application/doctor_booking.db')
cursor = conn.cursor()
cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
print(cursor.fetchall())
conn.close()