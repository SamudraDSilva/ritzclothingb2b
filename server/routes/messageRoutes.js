const express = require('express');
const { requireUser } = require('./middleware/auth.js');
const MessageService = require('../services/messageService');

const router = express.Router();

// Send a new message
router.post('/', requireUser, async (req, res) => {
  try {
    console.log(`Sending message from user ${req.user._id}:`, req.body);

    const message = await MessageService.sendMessage(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: { message }
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get conversation messages
router.get('/conversation/:conversationId', requireUser, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    console.log(`Fetching messages for conversation ${conversationId}`);

    const messages = await MessageService.getConversationMessages(
      conversationId,
      req.user._id,
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: { messages }
    });
  } catch (error) {
    console.error('Error fetching conversation messages:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get user's conversations
router.get('/conversations', requireUser, async (req, res) => {
  try {
    console.log(`Fetching conversations for user ${req.user._id}`);

    const conversations = await MessageService.getUserConversations(req.user._id);

    res.status(200).json({
      success: true,
      data: { conversations }
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Mark messages as read
router.patch('/conversation/:conversationId/read', requireUser, async (req, res) => {
  try {
    const { conversationId } = req.params;

    console.log(`Marking messages as read for conversation ${conversationId}`);

    await MessageService.markMessagesAsRead(conversationId, req.user._id);

    res.status(200).json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get unread message count
router.get('/unread-count', requireUser, async (req, res) => {
  try {
    console.log(`Getting unread message count for user ${req.user._id}`);

    const count = await MessageService.getUnreadMessageCount(req.user._id);

    res.status(200).json({
      success: true,
      data: { count }
    });
  } catch (error) {
    console.error('Error getting unread message count:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Clear chat history for a conversation
router.delete('/conversation/:conversationId/clear', requireUser, async (req, res) => {
  try {
    const { conversationId } = req.params;

    console.log(`Clearing chat history for conversation ${conversationId} by user ${req.user._id}`);

    await MessageService.clearChatHistory(conversationId, req.user._id);

    res.status(200).json({
      success: true,
      message: 'Chat history cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing chat history:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;