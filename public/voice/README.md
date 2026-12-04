# Pre-recorded voice clips (optional)

When voice guidance is on, the arrival line plays a recording from this folder if one exists,
and otherwise the browser's own voice reads it. Nothing breaks when the folders are empty.

Files are `public/voice/<lang>/arrived-<place id>.mp3`, where `<lang>` is `en` or `ar`:

| Place id   | Place                  | `ar` text (what to record)          |
| ---------- | ---------------------- | ----------------------------------- |
| `metro`    | Al Malaz Metro Station | وصلت إلى محطة مترو الملز            |
| `kap`      | King Abdullah Park     | وصلت إلى حديقة الملك عبدالله        |
| `zoo`      | Malaz Zoo              | وصلت إلى حديقة حيوان الملز          |
| `kuwait`   | Kuwait Roundabout Garden | وصلت إلى حديقة دوار الكويت        |
| `hospital` | Alam El Teb Hospital   | وصلت إلى مستشفى عالم الطب           |

English text is "You've arrived at <place name>", using the names in `src/i18n/messages.ts`.
The recordings are not part of this repository's code: check the voice provider's licence before shipping them.
