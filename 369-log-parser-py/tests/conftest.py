import pytest


@pytest.fixture
def sample_json_log():
    return '{"timestamp": "2023-10-27T10:00:00Z", "level": "INFO", "message": "User logged in", "user_id": 123}'


@pytest.fixture
def sample_apache_common_log():
    return '127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326'


@pytest.fixture
def sample_apache_combined_log():
    return '127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326 "http://www.example.com/start.html" "Mozilla/4.08 [en] (Win98; I ;Nav)"'


@pytest.fixture
def sample_syslog():
    return "Oct 11 22:14:15 mymachine su: 'su root' failed for lonvick on /dev/pts/8"


@pytest.fixture
def sample_nginx_error_log():
    return '2023/10/25 10:00:00 [error] 123#123: *1 open() "/usr/share/nginx/html/missing" failed (2: No such file or directory), client: 127.0.0.1, server: localhost, request: "GET /missing HTTP/1.1", host: "localhost"'
