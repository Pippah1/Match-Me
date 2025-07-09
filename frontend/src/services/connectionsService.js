import api from "./api";

export const sendRequest = async(receiverId) => {
    try {
        console.log("this is", receiverId);
        const response = await api.post(`/connections/request/${receiverId}`);
        return response;
    } catch (error) {
        console.error("Sending connection request failed: ", error);
        throw error;
    }
}

export const respondToRequest = async (requestId, accept, token) => {
    const response = await fetch("http://localhost:8081/connections/respond", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ requestId, accept })
    });

    if (!response.ok) {
        throw new Error("Response failed");
    }

    return response.json();
}

export const getRequests = async (receiverId, token) => {
    const response = await fetch("http://localhost:8081/connections/requests", {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ receiverId })
    });

    if (!response.ok) {
        throw new Error("Failed to get requests");
    }

    return response.json();
}

export const getConnections = async (requesterId, token) => {
    const response = await fetch("http://localhost:8081/connections", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"  
        },
        body: JSON.stringify({ requesterId })
    });

    if (!response.ok) {
        throw new Error("Failed to get connections");
    }

    return response.json();
}

export const disconnectConnection = async (requesterId) => {
    const response = await fetch("http://localhost:8081/connections/disconnect", {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ requesterId })
    });

    if (!response.ok) {
        throw new Error("Failed to disconnect connection");
    }

    return response.json();
}


//("/connections")

//@PostMapping("/request")
//    public ResponseEntity<?> sendRequest(@RequestParam Long requesterId, @RequestParam Long receiverId, Authentication auth) (DONEEEEEE)

//@PostMapping("/respond")
//    public ResponseEntity<?> respondToRequest(@RequestParam Long requestId, @RequestParam boolean accept, Authentication auth) (DONEEEEEEEE)

//    @GetMapping("requests")
//    public ResponseEntity<?> getRequests(@RequestParam Long receiverId, Authentication auth) (DONEEEEEE)

//@GetMapping
//    public ResponseEntity<?> getConnections(@RequestParam Long requesterId, Authentication auth) (DONEEE)

//    @PostMapping("/disconnect")
//    public ResponseEntity<?> disconnect(@RequestParam Long requesterId, Authentication auth) (DONEEEE)

//const response = await fetch("http://localhost:8081/login", {
//    method: "POST",
//    headers: { "Content-Type": "application/json" },
//    body: JSON.stringify({ email, password }),
//});