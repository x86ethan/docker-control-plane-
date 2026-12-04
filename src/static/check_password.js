async function check_password() {

    // Get password 
    const params = new URLSearchParams(window.location.search);
    const password = params.get("password");

    var result;

    // Try generate a token
    console.log("Joining API with password " + password)
    const url = window.location.origin + "/api/auth/login?password=" + password;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }

        result = await response.json();
        console.log(result);
    } catch (error) {
        console.error(error.message);
    }

    console.log("Token is", result["token"]);
    token = result["token"];

    var cookie = `${encodeURIComponent("token")}=${encodeURIComponent(token)}`;
    const expiration = new Date(Date.now() + 6 * 3600).toUTCString();
    cookie += `; expires=${expiration}`;
    cookie += `; path=/; secure;`

    document.cookie = cookie;

    console.log(`Cookie set: ${cookie}`);
}

