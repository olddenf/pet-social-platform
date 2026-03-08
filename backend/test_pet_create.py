import requests
import json

# 首先登录获取有效的token
login_url = "http://localhost:3001/api/v1/auth/login"
login_data = {
    "username": "testuser",
    "password": "testpassword"
}

try:
    # 尝试登录
    login_response = requests.post(login_url, json=login_data)
    print(f"Login Status: {login_response.status_code}")
    print(f"Login Response: {login_response.text}")
    
    if login_response.status_code == 200:
        token = login_response.json().get("access_token")
        print(f"Got token: {token[:50]}...")
        
        # 使用token创建宠物
        url = "http://localhost:3001/api/v1/pets/"
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {token}"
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
        
        response = requests.post(url, json=data, headers=headers)
        print(f"\nCreate Pet Status: {response.status_code}")
        print(f"Create Pet Response: {response.text}")
    else:
        print("Login failed, trying to register...")
        # 尝试注册
        register_url = "http://localhost:3001/api/v1/auth/register"
        register_data = {
            "username": "testuser",
            "email": "test@example.com",
            "password": "testpassword",
            "nickname": "测试用户"
        }
        register_response = requests.post(register_url, json=register_data)
        print(f"Register Status: {register_response.status_code}")
        print(f"Register Response: {register_response.text}")
        
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
