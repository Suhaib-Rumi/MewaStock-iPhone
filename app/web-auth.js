// This is a local shop. Neither provider receives the inventory or password.
const webAuth = (() => {
  if (window.DeviceLogin || window.Mewa || !window.isSecureContext ||
      !["https:", "http:"].includes(location.protocol) || window.top !== window) return null;

  const origin = "https://suhaib-rumi.github.io";
  const client = "889572077293-21v4tgnq92bdje2nb3jtrq9rlq9o9q2k.apps.googleusercontent.com";
  const nonce = crypto.randomUUID();
  const bytes = value => new TextEncoder().encode(value);
  const decode = value => Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/")), x => x.charCodeAt(0));
  const encode = value => btoa(String.fromCharCode(...new Uint8Array(value)))
    .replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/, "");
  const json = data => JSON.parse(new TextDecoder().decode(data));
  const hash = async data => new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  const googleEnabled = location.origin === origin;
  const passkeys = !!(window.PublicKeyCredential && navigator.credentials &&
    window.AuthenticatorAttestationResponse?.prototype.getPublicKey);
  let loading = false, ready = false, pending = null;

  // The GIS button is scoped to its current screen. Verify each signed ID token
  // with Google's published keys before trusting the subject or email address.
  async function identity(jwt) {
    const parts = jwt.split(".");
    valid(parts.length === 3);
    const [header, payload, signature] = parts;
    const meta = json(decode(header));
    valid(meta.alg === "RS256" && typeof meta.kid === "string");
    const keys = await fetch("https://www.googleapis.com/oauth2/v3/certs",
      {credentials:"omit",cache:"no-cache",redirect:"error"});
    valid(keys.ok);
    const jwk = (await keys.json()).keys.find(k => k.kid === meta.kid &&
      k.kty === "RSA" && k.alg === "RS256" && k.use === "sig");
    valid(jwk);
    const key = await crypto.subtle.importKey("jwk",jwk,
      {name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
    valid(await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,
      decode(signature),bytes(header+"."+payload)));
    const claims = json(decode(payload)), now = Date.now()/1000;
    valid(["https://accounts.google.com","accounts.google.com"].includes(claims.iss)
      && claims.aud === client && claims.nonce === nonce
      && (!claims.azp || claims.azp === client)
      && Number.isFinite(claims.exp) && claims.exp > now
      && Number.isFinite(claims.iat) && claims.iat <= now+90 && claims.iat > now-600
      && typeof claims.sub === "string" && claims.sub
      && claims.email_verified === true && typeof claims.email === "string" && claims.email);
    return {sub:claims.sub,email:claims.email};
  }
  function mountGoogle() {
    const slot = document.querySelector(".google-slot");
    if (!googleEnabled || !slot || loading || !navigator.onLine) return;
    if (!ready) {
      loading = true;
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onerror = () => { loading = false; script.remove(); };
      script.onload = () => {
        loading = false;
        if (!window.google?.accounts?.id) return;
        window.google.accounts.id.initialize({
          client_id:client,nonce,auto_select:false,ux_mode:"popup",
          callback: response => {
            if (!pending || !pending.slot.isConnected ||
                response.state !== pending.state || working) return;
            access("google", response.credential);
          }
        });
        ready = true;
        mountGoogle();
      };
      document.head.append(script);
      return;
    }
    if (pending?.slot === slot) return;
    const state = crypto.randomUUID();
    pending = {slot,state};
    slot.replaceChildren();
    window.google.accounts.id.renderButton(slot,{
      type:"standard",theme:"outline",size:"large",shape:"pill",
      text:"signin_with",state,width:Math.min(400, Math.floor(slot.clientWidth)),
      locale:lang === "ur" ? "ur" : "en"
    });
  }
  window.addEventListener("online",mountGoogle);

  // WebAuthn uses DER-encoded ECDSA signatures. Web Crypto accepts two fixed-size integers.
  function signatureBytes(buffer) {
    const sig = new Uint8Array(buffer), result = new Uint8Array(64);
    valid(sig[0] === 48 && sig[1] === sig.length-2);
    let pos = 2;
    for (const offset of [0,32]) {
      valid(sig[pos++] === 2);
      const size = sig[pos++];
      valid(size > 0 && size <= 33 && pos+size <= sig.length && sig[pos] < 128);
      if (size > 1 && sig[pos] === 0) valid(sig[pos+1] >= 128);
      const n = sig.slice(pos + (sig[pos] === 0 ? 1 : 0), pos+size);
      valid(n.length > 0 && n.length <= 32);
      result.set(n,offset+32-n.length);
      pos += size;
    }
    valid(pos === sig.length);
    return result;
  }
  async function checkProof(response, challenge, data, type) {
    const c = json(response.clientDataJSON);
    valid(c.type === type && c.origin === location.origin && !c.crossOrigin &&
      c.challenge === encode(challenge));
    const rp = await hash(bytes(location.hostname));
    valid(data.length >= 37 && rp.every((b,i) => data[i] === b) && (data[32] & 5) === 5);
  }
  const importPasskey = data => crypto.subtle.importKey("spki",data,
    {name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
  async function enroll(profile) {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const credential = await navigator.credentials.create({publicKey:{
      rp:{name:"MewaStock",id:location.hostname},
      user:{id:crypto.getRandomValues(new Uint8Array(32)),name:profile.email,displayName:profile.shop},
      pubKeyCredParams:[{type:"public-key",alg:-7}],challenge,timeout:60000,
      authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required",
        residentKey:"required",requireResidentKey:true},attestation:"none"
    }});
    const response = credential.response;
    await checkProof(response,challenge,new Uint8Array(response.getAuthenticatorData()),"webauthn.create");
    const publicKey = response.getPublicKey();
    valid(publicKey && response.getPublicKeyAlgorithm() === -7);
    await importPasskey(publicKey);
    return {id:encode(credential.rawId),key:encode(publicKey)};
  }
  async function unlock(record) {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const credential = await navigator.credentials.get({publicKey:{
      rpId:location.hostname,challenge,timeout:60000,userVerification:"required",
      allowCredentials:[{type:"public-key",id:decode(record.id),transports:["internal"]}]
    }});
    valid(credential.type === "public-key" && encode(credential.rawId) === record.id);
    const response = credential.response, data = new Uint8Array(response.authenticatorData);
    await checkProof(response,challenge,data,"webauthn.get");
    const signed = new Uint8Array(data.length+32);
    signed.set(data);
    signed.set(await hash(response.clientDataJSON),data.length);
    valid(await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},
      await importPasskey(decode(record.key)),signatureBytes(response.signature),signed));
  }
  return {passkeys,googleEnabled,identity,mountGoogle,enroll,unlock};
})();
