export const apiClient = {
  fetch: async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let token = null;
    if (typeof window !== 'undefined') {
      token = localStorage.getItem('crm_token');
    }
    
    const headers = new Headers(init?.headers);
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    return fetch(input, { ...init, headers });
  }
};
