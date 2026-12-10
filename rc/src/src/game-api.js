
export async function verifyCharacter({ characterId, discordId }) {
  const apiUrl = process.env.VERIFY_API_URL;
  const apiKey = process.env.VERIFY_API_KEY;

  if (!apiUrl || !apiKey) {
    return {
      ok: false,
      reason: "ยังไม่ได้เชื่อมต่อ API ของ NeoState TH"
    };
  }

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        characterId,
        discordId,
        server: "Laguna"
      })
    });

    if (!response.ok) {
      return { ok: false, reason: "ตรวจสอบข้อมูลไม่สำเร็จ" };
    }

    const data = await response.json();

    if (
      data.verified !== true ||
      String(data.ownerDiscordId) !== String(discordId) ||
      String(data.character?.id) !== String(characterId) ||
      String(data.character?.server).toLowerCase() !== "laguna"
    ) {
      return {
        ok: false,
        reason: "ไม่สามารถยืนยันเจ้าของตัวละครได้"
      };
    }

    return {
      ok: true,
      character: data.character
    };

  } catch (error) {
    console.error(error);
    return {
      ok: false,
      reason: "ระบบเกมไม่ตอบสนอง"
    };
  }
}

