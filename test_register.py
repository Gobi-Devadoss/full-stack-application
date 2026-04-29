import urllib.request
import urllib.parse
import json

data = json.dumps({
    'email': 'patient1@test.com',
    'password': 'pass123',
    'full_name': 'Patient One',
    'role': 'patient'
}).encode()

req = urllib.request.Request(
    'http://localhost:8000/api/auth/register',
    data=data,
    headers={'Content-Type': 'application/json'}
)

try:
    r = urllib.request.urlopen(req)
    print('Status:', r.status)
    print('Response:', r.read().decode())
except urllib.error.HTTPError as e:
    print('HTTP Error:', e.code)
    print('Reason:', e.reason)
    print('Body:', e.read().decode())
except Exception as e:
    print('Error:', e)