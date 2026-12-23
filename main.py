import decky


class Plugin:
    # noinspection PyMethodMayBeStatic
    async def get_bazzite_branch(self) -> str:
        try:
            with open("/etc/bazzite/image_branch") as file:
                branch = file.read().strip()
        except OSError as err:
            decky.logger.warning(f"Can't read the Bazzite branch, assuming stable: {err}")
            return "stable"
        if not branch:
            decky.logger.warning("/etc/bazzite/image_branch is empty, assuming stable")
            return "stable"
        return branch
