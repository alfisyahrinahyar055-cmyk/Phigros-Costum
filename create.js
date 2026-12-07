
export const levelCreates = [
  {
    type: "create-level",
    title: "Create New Level",
    description: "Upload and share your custom level.",
    requireConfirmation: true,
    options: [
      {
        query: "title",
        name: "Level Title",
        type: "text",
        required: true,
        def: "",
        placeholder: "Enter level title",
        limit: 100,
        shortcuts: []
      },
      {
        query: "artist",
        name: "Artist",
        type: "text",
        required: true,
        def: "",
        placeholder: "Enter artist name",
        limit: 100,
        shortcuts: []
      },
      {
        query: "author",
        name: "Chart Creator",
        type: "text",
        required: true,
        def: "",
        placeholder: "Enter creator name",
        limit: 100,
        shortcuts: []
      },
      {
        query: "description",
        name: "Description",
        type: "textArea",
        required: false,
        def: "",
        placeholder: "Describe your level",
        limit: 500,
        shortcuts: []
      },
      {
        query: "cover",
        name: "Level Cover",
        type: "file",
        required: false,
        def: "",
        validation: {
          type: "levelCover",
          maxSize: 10485760
        }
      },
      {
        query: "bgm",
        name: "Level Music",
        type: "file",
        required: true,
        def: "",
        validation: {
          type: "levelBgm",
          maxSize: 52428800
        }
      },
      {
        query: "preview",
        name: "Music Preview",
        type: "file",
        required: false,
        def: "",
        validation: {
          type: "levelPreview",
          maxSize: 10485760
        }
      },
      {
        query: "data",
        name: "Level Data",
        type: "file",
        required: true,
        def: "",
        validation: {
          type: "levelData",
          maxSize: 10485760
        }
      }
    ]
  }
];
