import api from "./api";

export const sendRequest = async (receiverId) => {
    try {
        const response = await api.post(`/connections/request/${receiverId}`);
        return response.data;
    } catch (error) {
        console.error("Sending connection request failed: ", error);
        throw error;
    }
}

export const dismissRecommendation = async (receiverId) => {
    try {
        const response = await api.post(`/connections/dismiss/${receiverId}`);
        return response.data;
    } catch (error) {
        console.error("Sending connection request failed: ", error);
        throw error;
    }
}

export const requestCancel = async (receiverId) => {
    try {
        const response = await api.delete(`/connections/cancel/${receiverId}`);
        return response.data;
    } catch (error) {
        console.error("Sending connection request failed: ", error);
        throw error;
    }
}

export const respondToRequest = async (requesterId, accept) => {
    try {
        const response = await api.patch('/connections/respond', {
            requesterId: requesterId,
            accept: accept
        });
        return response;
    } catch (error) {
        console.error("Responding to connection request failed: ", error);
        throw error;
    }
}


export const getRequests = async () => { //Nothing needed cause receiver id is the user id
    try {
        const response = await api.get('/connections/requests');
        return response.data;
    } catch (error) {
        console.error("Getting connection requests failed: ", error);
        throw error;
    }
}

export const getSentRequests = async () => {
    try {
        const response = await api.get('/connections/requests/sent');
        return response.data;
    } catch (error) {
        console.error("Getting sent connection requests failed: ", error);
        throw error;
    }
}

export const getConnections = async () => { //Nothing needed cause receiver id is the user id
    try {
        const response = await api.get('/connections');
        return response.data;
    } catch (error) {
        console.error("Getting connections failed: ", error);
        throw error;
    }
}

export const disconnectConnection = async (requestId) => { //needs request id
    try {
        const response = await api.delete(`/connections/disconnect/${requestId}`);
        return response.data;
    } catch (error) {
        console.error("Disconnecting connection failed: ", error);
        throw error;
    }
}