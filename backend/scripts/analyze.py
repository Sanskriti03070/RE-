import pandas as pd

url = "https://docs.google.com/spreadsheets/d/1JQDtNgysbS2_j9iOMC9epSILj8QB7Xvf3WqRAbDi0Vg/edit?resourcekey=&gid=1558707366#gid=1558707366"
df = pd.read_csv(url)

print(df.head())