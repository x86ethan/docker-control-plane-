async function check_password(password) {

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

    const token = result["token"];

    var cookie = `${encodeURIComponent("token")}=${encodeURIComponent(token)}`;
    const expiration = new Date(Date.now() + 6 * 3600 * 1000).toUTCString();
    cookie += `; expires=${expiration}`;
    cookie += `; path=/; secure;`

    document.cookie = cookie;

    window.location.href = window.location.origin;

}


async function check_token(token) {

    const url = window.location.origin + "/api/auth/token";
    try {
        console.log("Fetch...");
        const response = await fetch(url, {
            headers: {
                "Authorization": "Bearer: " + token
            }
        });



        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
            return false;
        }



        const result = await response.json();
        console.log("Valid: " + result["valid"]);
        return result["valid"];

    } catch (error) {
        console.error(error.message);
        return false;
    }


}
