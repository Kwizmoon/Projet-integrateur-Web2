const API = 'http://localhost:3000/api';

export async function login(username: string, password: string) {
    const res = await fetch(API + '/auth/login', {
        method: 'POST',
        headers: {'Content-Type' : 'application/json'},
        body: JSON.stringify({username, password})
    });
    return res;
}

export async function register(username: string, password: string) {
    const res = await fetch(API + '/auth/register', {
        method: 'POST',
        headers: { 'Content-Type' : 'application/json'},
        body: JSON.stringify({ username, password})
    });
    return res;
}

export async function getUser() {
    const token = localStorage.getItem('token');
    if (!token) return null;

    const res = await fetch(API + '/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
    });

    const body = await res.json();
    return body.user as {id: number; username: string; role: 'player' | 'admin'};  
}

export async function deleteUser() {
    const res = await fetch(API + '/auth/me', {
        method : 'DELETE',
        headers: {'Content-Type' : 'application/json'},
       
    })

    return res;
}

export function logout() {
    localStorage.removeItem('token');
}

//api function pour pas a reecrir toujours le contenu
export async function api(path: string, options: RequestInit = {}) {
    const token = localStorage.getItem('token');
    const res = await fetch(API + path, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
    return res.json();
}