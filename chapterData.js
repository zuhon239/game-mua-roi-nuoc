const chapters = {
    1: {
        title: "Làm quen với múa rối",
        npcDialogue: [
            "Chào mừng đến với nghệ thuật múa rối nước!",
            "Hãy bắt đầu với những động tác đơn giản..."
        ],
        sequences: [
            {
                keys: "WS",
                time: 3000,
                description: "Vẫy tay cúi đầu chào khán giả"
            },
            {
                keys: "WAD",
                time: 4000,
                description: "Múa vòng tròn"
            }
        ],
        difficulty: 1
    },
    2: {
        title: "Lễ hội làng",
        npcDialogue: [
            "Hôm nay là ngày hội làng!",
            "Hãy trình diễn những động tác phức tạp hơn..."
        ],
        sequences: [
            {
                keys: "WASD",
                time: 5000,
                description: "Múa điệu sen nở"
            },
            {
                keys: "WDSA",
                time: 5000,
                description: "Xoay người theo vòng tròn"
            }
        ],
        difficulty: 2
    },
    3: {
        title: "Rồng phun nước",
        npcDialogue: [
            "Đây là màn trình diễn cuối cùng!",
            "Hãy điều khiển con rồng thật điêu luyện..."
        ],
        sequences: [
            {
                keys: "WASDSWA",
                time: 7000,
                description: "Rồng bay lượn"
            },
            {
                keys: "WADWADS",
                time: 8000,
                description: "Rồng phun nước"
            }
        ],
        difficulty: 3
    }
};
