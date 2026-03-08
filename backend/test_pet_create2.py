import requests
import json

# 使用已注册的账号登录
login_url = "http://localhost:3001/api/v1/auth/login"
login_data = {
    "username": "testuser",
    "password": "testpassword"
}

try:
    # 登录获取token
    login_response = requests.post(login_url, json=login_data)
    print(f"Login Status: {login_response.status_code}")
    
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
        
        print(f"\nSending request to {url}")
        print(f"Headers: {headers}")
        print(f"Data: {data}")
        
        response = requests.post(url, json=data, headers=headers)
        print(f"\nCreate Pet Status: {response.status_code}")
        print(f"Create Pet Response: {response.text}")
        
        if response.status_code == 200:
            print("\n✅ 宠物创建成功！")
        else:
            print(f"\n❌ 宠物创建失败: {response.status_code}")
    else:
        print(f"Login failed: {login_response.text}")
        
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
