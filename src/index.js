
import "dotenv/config";
import {
  Client,
  GatewayIntentBits,
  Events,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  PermissionFlagsBits
} from "discord.js";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

client.once(Events.ClientReady, () => {
  console.log("LAGUNA VERIFY BOT ONLINE");
});

client.on(Events.InteractionCreate, async interaction => {
  try {
    if (
      interaction.isChatInputCommand() &&
      interaction.commandName === "verify-panel"
    ) {
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle("LAGUNA • VERIFY SYSTEM")
        .setDescription(
          "ยืนยันตัวละคร NeoState TH\nเซิร์ฟเวอร์ Laguna\n\nกดปุ่มด้านล่างเพื่อกรอก Character ID"
        );

      const button = new ButtonBuilder()
        .setCustomId("laguna_verify")
        .setLabel("ยืนยันตัวละคร")
        .setStyle(ButtonStyle.Primary);

      return interaction.reply({
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(button)
        ]
      });
    }

    if (
      interaction.isButton() &&
      interaction.customId === "laguna_verify"
    ) {
      const modal = new ModalBuilder()
        .setCustomId("laguna_modal")
        .setTitle("ยืนยันตัวละคร Laguna");

      const input = new TextInputBuilder()
        .setCustomId("character_id")
        .setLabel("Character ID")
        .setPlaceholder("กรอก ID ตัวละคร")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(40);

      modal.addComponents(
        new ActionRowBuilder().addComponents(input)
      );

      return interaction.showModal(modal);
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId === "laguna_modal"
    ) {
      const characterId = interaction.fields
        .getTextInputValue("character_id")
        .trim();

      return interaction.reply({
        content:
          `รับ Character ID: ${characterId}\n` +
          "สถานะ: รอตรวจสอบกับระบบ NeoState TH Laguna\n" +
          "ยังไม่มีการแจกยศจนกว่าจะยืนยันเจ้าของตัวละครได้",
        ephemeral: true
      });
    }
  } catch (error) {
    console.error(error);
  }
});

client.login(process.env.DISCORD_TOKEN);

