"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConciergeRecommendation = void 0;
// Mock AI Logic for Phase 2
const getConciergeRecommendation = async (req, res) => {
    try {
        const { query, guestId } = req.body;
        const hotelId = req.user?.hotelId;
        if (!query)
            return res.status(400).json({ message: 'Query is required' });
        // In a real implementation, we would fetch Guest context from DB 
        // and send it to an LLM (Claude/GPT) with a hotel-specific prompt.
        // For Phase 2, we return structured mock responses.
        let response = "I'd be happy to help with that! ";
        let suggestions = [];
        const lowerQuery = query.toLowerCase();
        if (lowerQuery.includes('dinner') || lowerQuery.includes('eat') || lowerQuery.includes('restaurant')) {
            response += "For a premium dining experience at Kuriftu, I highly recommend our Lakeside Restaurant. They serve exquisite Ethiopian-European fusion dishes with a stunning view of the water.";
            suggestions = ["Book a table for tonight", "View dinner menu", "Check dress code"];
        }
        else if (lowerQuery.includes('spa') || lowerQuery.includes('massage') || lowerQuery.includes('relax')) {
            response += "Our award-winning Kuriftu Spa offers traditional Swedish massages and restorative facial treatments that are perfect for unwinding. Would you like me to check for afternoon availability?";
            suggestions = ["View spa treatments", "Book 3PM slot", "Spa pricing"];
        }
        else if (lowerQuery.includes('activity') || lowerQuery.includes('do') || lowerQuery.includes('fun')) {
            response += "There's plenty to do! Today we have guided bird watching at 9AM and a traditional coffee ceremony at the cultural hub at 4PM. The weather is also perfect for kayaking on the lake.";
            suggestions = ["Join coffee ceremony", "Rent a kayak", "Daily activity schedule"];
        }
        else {
            response += "I'm currently looking into that for your resort. As your AI Concierge, I can recommend activities, dining, and spa services tailored to your guest's preferences.";
            suggestions = ["What are the resort highlights?", "Check weather forecast", "Request room service"];
        }
        res.json({
            text: response,
            suggestions,
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getConciergeRecommendation = getConciergeRecommendation;
