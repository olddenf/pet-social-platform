import requests
import json

# 测试宠物创建API
url = "http://localhost:3001/api/v1/pets/"
headers = {
    "Content-Type": "application/json",
    "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZXhwIjoxNjk5OTk5OTk5fQ.test"
}
data = {
    "name": "小年",
    "type": "DOG",
    "breed": "雪纳瑞",
    "gender": "FEMALE",
    "birthday": "2025-12-17",
    "description": "雪纳瑞",
    "is_public": True
}

try:
    response = requests.post(url, json=data, headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
