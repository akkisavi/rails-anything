import sqlite3, sys
con = sqlite3.connect(sys.argv[1] if len(sys.argv) > 1 else "orders.sqlite3")
con.execute("create table if not exists orders (id integer primary key, email text, cents integer)")
for line in con.iterdump():
    print(line)
