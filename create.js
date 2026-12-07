
export const levelCreates = [
  {
    type: "create-level",
    title: "Create Level",
    description: "Upload and share your custom level.",
    requireConfirmation: true,
    options: [
      {
        query: "title",
        name: "Level Title",
        required: true,
        type: "text",
        def: "",
        placeholder: "Enter level title",
        limit: 100,
        shortcuts: []
      },
      {
        query: "artist",
        name: "Artist",
        required: true,
        type: "text",
        def: "",
        placeholder: "Enter artist name",
        limit: 100,
        shortcuts: []
      },
      {
        query: "description",
        name: "Description",
        required: false,
        type: "textArea",
        def: "",
        placeholder: "Describe your level",
        limit: 1000,
        shortcuts: []
      },
      {
        query: "cover",
        name: "Level Cover",
        required: true,
        type: "file",
        def: "",
        validation: {
          type: "levelCover"
        }
      },
      {
        query: "bgm",
        name: "Level Music",
        required: true,
        type: "file",
        def: "",
        validation: {
          type: "levelBgm"
        }
      },
      {
        query: "preview",
        name: "Music Preview",
        required: false,
        type: "file",
        def: "",
        validation: {
          type: "levelPreview"
        }
      },
      {
        query: "data",
        name: "Level Data",
        required: true,
        type: "file",
        def: "",
        validation: {
          type: "levelData"
        }
      }
    ]
  }
];
