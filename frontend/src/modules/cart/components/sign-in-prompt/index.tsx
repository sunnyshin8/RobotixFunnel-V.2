import { Button, Heading, Text } from "@/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const SignInPrompt = () => {
  return (
    <div className="bg-gray-100 border border-gray-200 rounded-xl p-4 flex items-center justify-between">
      <div>
        <Heading level="h2" className="text-lg font-semibold text-gray-900">
          Already have an account?
        </Heading>
        <Text className="text-sm text-gray-500 mt-1">
          Sign in for a better experience.
        </Text>
      </div>
      <div>
        <LocalizedClientLink href="/account">
          <Button variant="secondary" className="h-10 bg-blue-600 hover:bg-blue-700 text-white border-none" data-testid="sign-in-button">
            Sign In
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default SignInPrompt
