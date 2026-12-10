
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

import {
  findByDiscord,
  findByCharacter,
  saveVerification
} from "./db.js";

import { verifyCharacter } from "./game-api.js";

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
      if (!interaction.memberPermissions?.has(
        PermissionFlagsBits.ManageGuild
      )) {
        return interaction.reply({
          content: "คำสั่งนี้สำหรับแอดมินเท่านั้น",
          ephemeral: true
        });
      }

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle("LAGUNA • VERIFY SYSTEM")
        .setDescription(
          "ยืนยันตัวละคร NeoState TH\n" +
          "เซิร์ฟเวอร์ Laguna\n\n" +
          "กดปุ่มด้านล่างเพื่อกรอก Character ID"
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
      await interaction.deferReply({ ephemeral: true });

      const characterId = interaction.fields
        .getTextInputValue("character_id")
        .trim();

      if (!/^[A-Za-z0-9_-]{1,40}$/.test(characterId)) {
        return interaction.editReply("Character ID ไม่ถูกต้อง");
      }

      if (findByDiscord(interaction.user.id)) {
        return interaction.editReply(
          "บัญชี Discord นี้ยืนยันตัวละครไปแล้ว"
        );
      }

      if (findByCharacter(characterId)) {
        return interaction.editReply(
          "Character ID นี้ถูกผูกกับบัญชีอื่นแล้ว"
        );
      }

      const result = await verifyCharacter({
        characterId,
        discordId: interaction.user.id
      });

      if (!result.ok) {
        return interaction.editReply(
          "ยืนยันไม่สำเร็จ: " + result.reason
        );
      }

      const role = await interaction.guild.roles.fetch(
        process.env.VERIFIED_ROLE_ID
      );

      if (!role) {
        return interaction.editReply("ไม่พบยศที่ตั้งค่าไว้");
      }

      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      await member.roles.add(role);

      saveVerification({
        discordId: interaction.user.id,
        characterId,
        characterName: result.character.name || "Unknown",
        server: "Laguna"
      });

      const profile = new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle("ยืนยันตัวละครสำเร็จ")
        .addFields(
          {
            name: "ชื่อตัวละคร",
            value: String(result.character.name || "-"),
            inline: true
          },
          {
            name: "Character ID",
            value: characterId,
            inline: true
          },
          {
            name: "เซิร์ฟเวอร์",
            value: "Laguna",
            inline: true
          }
        );

      return interaction.editReply({
        content: "ยืนยันสำเร็จ! คุณได้รับยศแล้ว",
        embeds: [profile]
      });
    }

  } catch (error) {
    console.error(error);

    const message = "ระบบขัดข้อง กรุณาติดต่อแอดมิน";

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(message).catch(() => {});
    } else {
      await interaction.reply({
        content: message,
        ephemeral: true
      }).catch(() => {});
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
