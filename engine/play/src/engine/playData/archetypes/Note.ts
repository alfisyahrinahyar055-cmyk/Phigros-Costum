export class Note extends Archetype {
    import = this.defineImport({
        time: {
            name: 'time',
            type: Number,
        },
        lane: {
            name: 'lane',
            type: Number,
        },
    })
}
